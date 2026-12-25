# Chess Game with React and WebSocket


https://github.com/user-attachments/assets/3ff27c9b-4c3d-461a-b41f-a4fc3a239c19



A real-time multiplayer chess game built with React for the frontend and WebSocket for real-time communication, allowing friends to create or join rooms and play chess online. The project also supports offline play and includes a modular component structure for a seamless user experience.
Table of Contents

## Technologies

Frontend: React, TypeScript, Tailwind CSS

Real-Time Communication: WebSocket (client-side via useWebSocket hook)

Routing: React Router for navigation between pages (Menu, PlayWithFriend, PlayOffline, RoomMenu)

State Management: React Context (or optional Zustand/Redux for scalability)

Build Tool: Vite (or Create React App, depending on your setup)

CDN Dependencies: React, React DOM

## Setup Instructions
Prerequisites

Node.js (v16 or higher)
npm 
A WebSocket server (see WebSocket Server section for details)

## Installation & Setup

Follow these steps to set up and run the project locally.

### 1. Clone the Repository

```bash
git clone https://github.com/anup4747/WebSocketXChess.git
cd WebSocketXChess
```

### 2. Install Frontend Dependencies

Navigate to the client directory and install the required dependencies.

```bash
cd client
npm install
```

### 3. Install Backend Dependencies

Navigate to the server directory and install the required dependencies.

```bash
cd ../server
npm install
```

## Running the Application

### 1. Start the Frontend

Open a terminal and run:

```bash
cd client
npm run dev
```

The frontend development server will start. Open the URL displayed in your terminal to access the application.

### 2. Start the WebSocket Server

Open a separate terminal and run:

```bash
cd server
npm start
```

The WebSocket server will start and handle real-time communication between players.

## Tech Stack

- Frontend: JavaScript, React / Vite (if applicable)
- Backend: Node.js
- Real-time Communication: WebSockets

## Contributing

Contributions, issues, and feature requests are welcome.

Feel free to fork the repository and submit a pull request.
