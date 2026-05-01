# AI-First CRM: HCP Log Interaction Module

## Project Overview
This project is an AI-first CRM module designed for Life Science field representatives. it allows users to log interactions with Healthcare Professionals (HCPs) through both a structured form and a conversational AI chat interface.

## Features
- **Conversational Logging:** Extracts entities (Name, Time, Date) from natural language.
- **State Management:** Uses Redux to sync AI extractions with the UI form.
- **Real-time Feedback:** Instant sentiment analysis and meeting summarization.

## Tech Stack
- **Frontend:** React, Redux[cite: 1]
- **Backend:** Python, FastAPI[cite: 1]
- **AI Framework:** LangGraph[cite: 1]
- **LLM:** Llama-3.3-70b-versatile via Groq[cite: 1]

## LangGraph Tools Implemented
The agent utilizes 5 specific tools for sales-related activities[cite: 1]:
1. `log_interaction`: Captures and summarizes meeting data[cite: 1].
2. `edit_interaction`: Allows modification of previously logged data[cite: 1].
3. `search_hcp_history`: Retrieves past interaction context[cite: 1].
4. `schedule_follow_up`: Tracks upcoming tasks and meetings[cite: 1].
5. `get_hcp_preferences`: Provides personalized HCP engagement data[cite: 1].

## Setup Instructions
1. **Backend:**
   - Navigate to `/backend`.
   - Install dependencies: `pip install -r requirements.txt`.
   - Run: `python main.py`.
2. **Frontend:**
   - Navigate to `/frontend`.
   - Install dependencies: `npm install`.
   - Run: `npm start`.