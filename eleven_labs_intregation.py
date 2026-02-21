from dotenv import load_dotenv
import os
import requests
from flask import Flask, jsonify, render_template
from flask_cors import CORS

load_dotenv()

app = Flask(__name__)
CORS(app)

ELEVENLABS_API_KEY = os.getenv("eleven_labs_api_key")
AGENT_ID = os.getenv("eleven_labs_agent_id")


@app.route("/api/signed-url", methods=["GET"])
def get_signed_url():
    """
    Your React app calls this endpoint to get a one-time signed WebSocket URL.
    The frontend then connects directly to ElevenLabs over that WebSocket.
    """
    if not ELEVENLABS_API_KEY or not AGENT_ID:
        return jsonify({"error": "Missing API key or Agent ID in .env"}), 500

    try:
        resp = requests.get(
            f"https://api.elevenlabs.io/v1/convai/conversation/get-signed-url?agent_id={AGENT_ID}",
            headers={"xi-api-key": ELEVENLABS_API_KEY},
            timeout=10,
        )
        resp.raise_for_status()
        data = resp.json()
        return jsonify({"signed_url": data.get("signed_url")})
    except requests.RequestException as e:
        return jsonify({"error": str(e)}), 502


@app.route("/")
def index():
    """Demo page — shows a button that opens the conversation popup."""
    return render_template("index.html")


@app.route("/conversation")
def conversation():
    """
    Full-screen conversation page. Open this as a popup or iframe from React:
      window.open('http://localhost:8000/conversation', 'ai-chat', 'width=440,height=640')
    """
    return render_template("conversation.html")


if __name__ == "__main__":
    NGROK_URL = "https://inartistic-cristopher-certifiable.ngrok-free.dev"
    print(f"API Key: {'present' if ELEVENLABS_API_KEY else '✗'}")
    print(f"Agent ID: {'present' if AGENT_ID else '✗'}")
    print()
    print(f"  Demo page:        {NGROK_URL}")
    print(f"  Conversation:     {NGROK_URL}/conversation")
    print(f"  Signed URL API:   {NGROK_URL}/api/signed-url")
    print()
    app.run(debug=True, port=8000, host="0.0.0.0")
