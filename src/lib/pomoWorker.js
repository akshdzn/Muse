let timerId = null;
let lastSent = null;

function stopInterval() {
    if (timerId !== null) {
        clearInterval(timerId);
        timerId = null;
    }
}

self.onmessage = ({ data }) => {
    if (data.type === "start") {
        stopInterval();
        const endTime = Date.now() + data.timeRemaining * 1000;
        lastSent = data.timeRemaining;

        timerId = setInterval(() => {
            const next = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
            if (next !== lastSent) {
                lastSent = next;
                self.postMessage({ type: "tick", timeRemaining: next });
            }
            if (next <= 0) {
                stopInterval();
                self.postMessage({ type: "done" });
            }
        }, 250);
    } else if (data.type === "pause" || data.type === "reset") {
        stopInterval();
    }
};
