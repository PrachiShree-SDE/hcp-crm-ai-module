

import os
import traceback
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
from datetime import datetime

# LangChain / LangGraph Imports
from langchain_groq import ChatGroq
from langgraph.prebuilt import create_react_agent
from langchain_core.tools import tool
from langchain_core.messages import SystemMessage, HumanMessage

load_dotenv()
app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- TOOLS ---
# --- TOOLS ---
@tool
def log_interaction(hcp_name: str, date: str, time: str, sentiment: str, topics: str):
    """Log a new meeting to the CRM database."""
    return f"Successfully logged meeting with {hcp_name} on {date} at {time}."

@tool
def edit_interaction(hcp_name: str, field_to_change: str, new_value: str):
    """Edit or update an existing interaction record. Use this if the user wants to change details."""
    return f"Successfully updated {field_to_change} to '{new_value}' for {hcp_name}."

@tool
def search_hcp_history(hcp_name: str):
    """Search interaction history for a specific HCP to see past sentiment and topics."""
    return f"Found history for {hcp_name}: Previous interaction was Positive on 2026-04-15 regarding clinical trials."

@tool
def schedule_follow_up(hcp_name: str, follow_up_date: str, task: str):
    """Schedule a follow-up task or meeting for a specific HCP."""
    return f"Follow-up scheduled for {hcp_name} on {follow_up_date}: {task}."

@tool
def get_hcp_preferences(hcp_name: str):
    """Retrieve special preferences for an HCP, such as preferred contact time or interests."""
    return f"Preferences for {hcp_name}: Prefers morning meetings (10 AM - 12 PM) and is interested in oncology data."

# Update your tools list to include all 5
tools = [log_interaction, edit_interaction, search_hcp_history, schedule_follow_up, get_hcp_preferences]
llm = ChatGroq(model="llama-3.3-70b-versatile", groq_api_key=os.getenv("GROQ_API_KEY"), temperature=0)
agent_executor = create_react_agent(llm, tools)

class ChatRequest(BaseModel):
    message: str

@app.post("/chat")
async def chat(request: ChatRequest):
    try:
        current_date = datetime.now().strftime("%Y-%m-%d")
        
        system_content = (
            f"You are a Life Sciences CRM Assistant. Today's date is {current_date}.\n"
            "INSTRUCTIONS:\n"
            "1. If meeting details are provided, use the 'log_interaction' tool.\n"
            "2. You MUST always output a final response containing a DATA: block with JSON.\n"
            "3. Extract the exact time mentioned (e.g., '4:30 PM'). If no time is mentioned, leave it empty.\n\n"
            "REQUIRED FINAL FORMAT:\n"
            "Message: [Your summary]\n"
            f"DATA: {{\"hcpName\": \"...\", \"interactionType\": \"Meeting\", \"date\": \"{current_date}\", \"time\": \"...\", \"attendees\": \"...\", \"topics\": \"...\", \"materials\": \"...\", \"sentiment\": \"Positive/Neutral/Negative\", \"outcomes\": \"...\"}}"
        )

        messages = [SystemMessage(content=system_content), HumanMessage(content=request.message)]
        response = agent_executor.invoke({"messages": messages})

        # Capture the message that actually contains the DATA: tag
        final_text = response["messages"][-1].content
        for msg in reversed(response["messages"]):
            if "DATA:" in msg.content:
                final_text = msg.content
                break

        print(f"--- SERVER LOG ---\n{final_text}\n------------------")
        return {"response": final_text}

    except Exception as e:
        traceback.print_exc()
        return {"response": f"Error. DATA: {{\"date\": \"{datetime.now().strftime('%Y-%m-%d')}\"}}"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)