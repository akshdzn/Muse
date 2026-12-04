<script>
    import {
        PencilSimple,
        Play,
        Pause,
        ClockClockwise,
        CaretUp,
        CaretDown,
        CheckFat,
    } from "phosphor-svelte";

    import { onDestroy } from "svelte";
    import Scritto from "@scritto/svelte";

    import AlarmSound from "/analogAlarm.mp3";
    const AlarmAudio = new Audio(AlarmSound);

    let modes = ["work", "break", "long"];
    let modeTimes = [1500, 300, 600];
    let currentModeTime = modeTimes[0];
    let currentMode = modes[0];

    let modeColors = ["#FF3131", "#0077FF", "#00CA36"];

    function updateMode(mode) {
        currentModeTime = modeTimes[mode];
        currentMode = modes[mode];
        timeRemaining = currentModeTime;
        document.documentElement.style.setProperty(
            "--accent",
            modeColors[mode],
        );
    }

    let timeRemaining = currentModeTime;
    let isTimerRunning = false;
    let isTimerFinished = true;

    const timerWorker = new Worker(
        new URL("./pomoWorker.js", import.meta.url),
        { type: "module" },
    );

    timerWorker.onmessage = ({ data }) => {
        if (data.type === "tick") {
            timeRemaining = data.timeRemaining;
        } else if (data.type === "done") {
            resetPomo();
            AlarmAudio.play();
        }
    };

    onDestroy(() => {
        timerWorker.terminate();
    });

    function startPomo() {
        if (!isTimerRunning && !isEditOpen) {
            isTimerRunning = true;
            isTimerFinished = false;
            timerWorker.postMessage({ type: "start", timeRemaining });
        }
    }

    function pausePomo() {
        if (isTimerRunning) {
            timerWorker.postMessage({ type: "pause" });
            isTimerRunning = false;
        }
    }

    function resetPomo() {
        timerWorker.postMessage({ type: "reset" });
        isTimerRunning = false;
        isTimerFinished = true;
        timeRemaining = currentModeTime;
    }

    function formatTime(time) {
        let mins = Math.floor(time / 60);
        let secs = time % 60;
        let formatTime =
            String(mins).padStart(2, "0") + ":" + String(secs).padStart(2, "0");
        return formatTime;
    }

    let isEditOpen = false;
    let isEditActive = false;

    function openCloseEdit() {
        if (isEditOpen) {
            isEditActive = false;
            document
                .querySelector(".edit-menu")
                .classList.add("edit-menu-close-anim");

            setTimeout(() => {
                isEditOpen = false;
            }, 400);
        } else {
            isEditOpen = true;
            isEditActive = true;
        }
    }

    function updateCurrentTime(modif) {
        if (timeRemaining + modif > 0) {
            timeRemaining = timeRemaining + modif;
        }
    }

    // title change
    $: if (isTimerRunning) {
        document.title = "Muse | " + formatTime(timeRemaining);
    } else {
        document.title = "Muse";
    }
</script>

{#if isEditOpen}
    <div class="edit-menu">
        <div class="toggleBx">
            <div class={`button-bg ${currentMode}`}></div>
            <button
                class={currentMode == "work"
                    ? "toggle-item toggle-active"
                    : "toggle-item"}
                on:click={() => {
                    updateMode(0);
                }}
            >
                work
            </button>
            <button
                class={currentMode == "break"
                    ? "toggle-item toggle-active"
                    : "toggle-item"}
                on:click={() => {
                    updateMode(1);
                }}
            >
                break
            </button>
            <button
                class={currentMode == "long"
                    ? "toggle-item toggle-active"
                    : "toggle-item"}
                on:click={() => {
                    updateMode(2);
                }}
            >
                long
            </button>
        </div>

        <div class="edit-timeBx">
            <div class="edit-controls">
                <button
                    on:click={() => {
                        updateCurrentTime(60);
                    }}><CaretUp size={28} weight="fill"></CaretUp></button
                >
                <button
                    on:click={() => {
                        updateCurrentTime(-60);
                    }}><CaretDown size={28} weight="fill"></CaretDown></button
                >
            </div>
            <div class="edit-time">
                <Scritto bounce={true} value={formatTime(timeRemaining)} />
            </div>
            <div class="edit-controls">
                <button
                    on:click={() => {
                        updateCurrentTime(1);
                    }}><CaretUp size={28} weight="fill"></CaretUp></button
                >
                <button
                    on:click={() => {
                        updateCurrentTime(-1);
                    }}><CaretDown size={28} weight="fill"></CaretDown></button
                >
            </div>
        </div>

        <button class="edit-done" on:click={openCloseEdit}>
            <CheckFat weight="fill" size={14}></CheckFat>
            DONE
        </button>
    </div>
{/if}

<div class="pomodoro">
    {#if !isTimerFinished}
        <button class="pomo-button" aria-label="button" on:click={resetPomo}>
            <ClockClockwise weight="fill" size={24}></ClockClockwise>
        </button>
    {:else}
        <button
            class={isEditActive ? "pomo-button button-active" : "pomo-button"}
            aria-label="button"
            on:click={openCloseEdit}
        >
            <PencilSimple weight="fill" size={24}></PencilSimple>
        </button>
    {/if}
    <div class="pomo-timeBx">
        <div class="pomo-attachment">{currentMode}</div>
        <div class="pomo-time-bg">
            <div class="pomo-time">
                <Scritto bounce={true} value={formatTime(timeRemaining)} />
            </div>
        </div>
    </div>
    {#if isTimerRunning}
        <button class="pomo-button" aria-label="button" on:click={pausePomo}>
            <Pause class="play-pomo" weight="fill" size={24}></Pause>
        </button>
    {:else}
        <button class="pomo-button" aria-label="button" on:click={startPomo}>
            <Play class="play-pomo" weight="fill" size={24}></Play>
        </button>
    {/if}
</div>
