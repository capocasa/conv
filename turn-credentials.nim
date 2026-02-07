import std/[json, times, base64, strutils]

# Use openssl command for HMAC-SHA1
import std/osproc

const
  secret = "baq1buyq2zk7vq4p4fw608h1njd2mbxquu24uj7s8w"
  turnHost = "turn.capocasa.net"
  ttl = 86400

let
  expiresAt = epochTime().int + ttl
  username = $expiresAt & ":webrtc"
  
# Generate HMAC-SHA1 via openssl
let cmd = "echo -n '" & username & "' | openssl dgst -sha1 -hmac '" & secret & "' -binary | base64"
let (output, exitCode) = execCmdEx(cmd)
let credential = output.strip()

headers["Content-Type"] = "application/json"
headers["Access-Control-Allow-Origin"] = "*"

body = $(%*{
  "ttl": ttl,
  "iceServers": [
    {"urls": "stun:" & turnHost & ":3478"},
    {
      "urls": ["turn:" & turnHost & ":3478?transport=udp", "turn:" & turnHost & ":3478?transport=tcp"],
      "username": username,
      "credential": credential
    }
  ]
})
