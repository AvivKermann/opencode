/** @jsxImportSource @opentui/solid */
import { Plugin } from "@opencode/plugin/tui"
import { Rpc } from "@opencode/plugin/rpc"
import { createResource, onCleanup, Show } from "solid-js"

type Goal = {
    objective: string
    status: "active" | "paused" | "complete"
    reason?: string
}

const goalSchema = {
    anyOf: [
        { type: "null" },
        {
            type: "object",
            properties: {
                objective: { type: "string" },
                status: { type: "string", enum: ["active", "paused", "complete"] },
                reason: { type: "string" },
            },
            required: ["objective", "status"],
        },
    ],
}

// Built-in opencode.goal RPC contract (OpenCode 2.2.1).
const GoalRpc = Rpc.define({
    id: "opencode.goal",
    methods: {
        get: {
            input: {
                type: "object",
                properties: { sessionID: { type: "string" } },
                required: ["sessionID"],
                additionalProperties: false,
            },
            output: goalSchema,
        },
    },
    events: {
        changed: {
            schema: {
                type: "object",
                properties: { sessionID: { type: "string" }, goal: goalSchema },
                required: ["sessionID", "goal"],
            },
        },
    },
})

export default Plugin.define({
    id: "local.goal-sidebar",
    setup(api) {
        api.keymap.layer(() => ({
            mode: "global",
            enabled: () => api.ui.router.current().type === "session",
            commands: [{
                id: "goal-sidebar.open", title: "Show session goal", bind: "<leader>o", palette: true,
                run: () => {
                    const route = api.ui.router.current()
                    if (route.type !== "session") return
                    api.ui.dialog.show(() => (
                        <box paddingX={3} paddingY={1}>
                            <GoalPanel api={api} sessionID={route.sessionID} dialog />
                        </box>
                    ))
                    api.ui.dialog.set({ size: "medium", centered: true })
                },
            }],
            bindings: ["goal-sidebar.open"],
        }))
        return api.ui.slot({
            after: "sidebar.content",
            render: (props) => <GoalPanel api={api} sessionID={props.sessionID} />,
        })
    },
})

function GoalPanel(props: { api: Plugin.Context; sessionID: string; dialog?: boolean }) {
    const theme = props.api.theme
    const rpc = props.api.client.rpc(GoalRpc)
    const [goal, { refetch }] = createResource(() => props.sessionID, async (sessionID) => {
        const location = props.api.data.session.get(sessionID)?.location
            ?? props.api.location ?? props.api.data.location.default()
        return await rpc.get({ sessionID }, { location }) as Goal | null
    })
    const unsubscribe = props.api.data.listen(({ details: event }) => {
        if (event.type === "server.connected" ||
            (event.type === "rpc.opencode.goal.changed" && event.data.sessionID === props.sessionID)) {
            void refetch()
        }
    })
    onCleanup(unsubscribe)

    const colors = {
        active: theme.text.feedback.info.base,
        paused: theme.text.feedback.warning.base,
        complete: theme.text.feedback.success.base,
    }
    const labels = { active: "Active", paused: "Paused", complete: "Complete" }
    const actions = () => {
        if (!props.dialog || goal.error || !goal()) return []
        const status = goal()!.status
        return [
            ...(status === "active" ? [{ name: "pause", key: "p" }] : []),
            ...(status === "paused" ? [{ name: "resume", key: "r" }] : []),
            { name: "clear", key: "x" },
        ]
    }
    const update = async (action: string) => {
        try {
            await props.api.client.session.command({ sessionID: props.sessionID, name: "goal", text: action })
            if (action === "clear") props.api.ui.dialog.clear()
        } catch {
            props.api.ui.toast.show({ message: `Could not ${action} the goal`, variant: "error" })
        }
    }
    if (props.dialog) props.api.keymap.layer(() => ({
        mode: "modal",
        commands: actions().map(({ name, key }) => ({ bind: key, title: `${name} goal`, run: () => update(name) })),
    }))

    return (
        <box flexDirection="column">
            <box flexDirection="row" justifyContent="space-between">
                <text fg={theme.text.base}><b>Goal</b></text>
                <Show when={props.dialog}><text fg={theme.text.muted} onMouseUp={() => props.api.ui.dialog.clear()}>esc</text></Show>
            </box>
            <Show when={!goal.error} fallback={<text fg={theme.text.feedback.error.base}>Unable to load goal</text>}>
                <Show when={goal()} fallback={
                    <text fg={theme.text.muted}>{goal.loading ? "Loading goal…" : "No goal set · /goal <objective>"}</text>
                }>
                    {(current) => (
                        <box flexDirection="column">
                            <text fg={colors[current().status]}>{labels[current().status]}</text>
                            <text fg={theme.text.base} wrapMode="word">{current().objective}</text>
                            <Show when={current().reason}>
                                <text fg={theme.text.muted} wrapMode="word">{current().reason}</text>
                            </Show>
                        </box>
                    )}
                </Show>
            </Show>
            <Show when={actions().length}>
                <box flexDirection="row" gap={2} marginTop={1}>
                    {actions().map(({ name, key }) => <text fg={theme.text.muted} onMouseUp={() => void update(name)}>{name} {key}</text>)}
                </box>
            </Show>
        </box>
    )
}
