import "./App.css";
import React from "react";
import { Routes, Route, useLocation, Navigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import Menu from "./pages/menu";
import PlayChess from "./pages/chessPage";
import InConstuction from "./pages/inConstruction";
import PageNotFound from "./pages/pageNotFound";
import ChessRoomMenu from "./pages/roomMenu";
import ChessSettingsPage from "./pages/chessSettingPage";
import { GameThemeProvider, useGameThemeContext } from "./context/themeContext";
import { RoomProvider } from "./context/roomContext";
import { PlayerNameProvider } from "./context/playerName";
import { BoardStateProvider } from "./context/boardContext";
import { GameModeProvider } from "./context/gameModeContext";
import { PointsContextProvider } from "./context/pointsContext";
import { VolumeStateProvider } from "./context/volumeContext";
import { SocketIOProvider } from "./context/SocketIOContext";

const PageTransition: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -8 }}
    transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
    className="w-full min-h-screen flex flex-col"
  >
    {children}
  </motion.div>
);

const AppContent: React.FC = () => {
  const { themeClasses } = useGameThemeContext();
  const location = useLocation();

  return (
    <main className={`min-h-screen w-full transition-colors duration-200 overflow-x-hidden ${themeClasses}`}>
      <AnimatePresence mode="wait" initial={false}>
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<PageTransition><Menu /></PageTransition>} />
          <Route path="/play" element={<PageTransition><PlayChess /></PageTransition>} />
          <Route path="/rooms" element={<PageTransition><ChessRoomMenu /></PageTransition>} />
          <Route path="/join/:roomCode" element={<PageTransition><ChessRoomMenu /></PageTransition>} />
          <Route path="/room/:roomCode" element={<PageTransition><PlayChess /></PageTransition>} />
          <Route path="/settings" element={<PageTransition><ChessSettingsPage /></PageTransition>} />
          <Route path="/bot" element={<PageTransition><InConstuction /></PageTransition>} />

          {/* Friendly redirects from previous URLs */}
          <Route path="/playoffline" element={<Navigate to="/play" replace />} />
          <Route path="/playmulti" element={<Navigate to="/rooms" replace />} />
          <Route path="/roommenu" element={<Navigate to="/rooms" replace />} />
          <Route path="/setting" element={<Navigate to="/settings" replace />} />
          <Route path="/construction" element={<Navigate to="/bot" replace />} />

          <Route path="*" element={<PageTransition><PageNotFound /></PageTransition>} />
        </Routes>
      </AnimatePresence>
    </main>
  );
};

const App: React.FC = () => {
  return (
    <GameThemeProvider>
      <VolumeStateProvider>
        <GameModeProvider>
          <SocketIOProvider>
            <PlayerNameProvider>
              <RoomProvider>
                <BoardStateProvider>
                  <PointsContextProvider>
                    <AppContent />
                  </PointsContextProvider>
                </BoardStateProvider>
              </RoomProvider>
            </PlayerNameProvider>
          </SocketIOProvider>
        </GameModeProvider>
      </VolumeStateProvider>
    </GameThemeProvider>
  );
};

export default App;
