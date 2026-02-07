// Patch RTCPeerConnection to fire addstream when track is added
(function() {
    const origRTCPeerConnection = window.RTCPeerConnection;
    window.RTCPeerConnection = function(...args) {
        const pc = new origRTCPeerConnection(...args);
        const remoteStream = new MediaStream();
        let addstreamFired = false;
        
        pc.addEventListener("track", function(event) {
            console.log("[PATCH] Track event:", event.track.kind, "streams:", event.streams?.length || 0);
            
            // Add track to our combined stream
            remoteStream.addTrack(event.track);
            console.log("[PATCH] Added track to remoteStream, total tracks:", remoteStream.getTracks().length);
            
            // Fire addstream once we have tracks
            if (!addstreamFired && remoteStream.getTracks().length > 0) {
                addstreamFired = true;
                console.log("[PATCH] Firing synthetic addstream event");
                const addStreamEvent = new Event("addstream");
                addStreamEvent.stream = remoteStream;
                
                // Try both methods
                setTimeout(() => {
                    pc.dispatchEvent(addStreamEvent);
                    if (pc.onaddstream) {
                        console.log("[PATCH] Calling pc.onaddstream");
                        pc.onaddstream(addStreamEvent);
                    } else {
                        console.log("[PATCH] WARNING: No pc.onaddstream handler set!");
                    }
                }, 100);
            }
        });
        
        return pc;
    };
    window.RTCPeerConnection.prototype = origRTCPeerConnection.prototype;
    Object.keys(origRTCPeerConnection).forEach(k => window.RTCPeerConnection[k] = origRTCPeerConnection[k]);
    console.log("[PATCH] RTCPeerConnection patched v2");
})();
