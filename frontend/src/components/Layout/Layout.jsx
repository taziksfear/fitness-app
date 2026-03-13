import React, { useState } from "react";
import Header from "./Header";
import TabBar from "./TabBar";
import Fab from "./Fab";
import WorkoutModal from "../Modals/WorkoutModal";

const Layout = ({ children }) => {
  const [showWorkoutModal, setShowWorkoutModal] = useState(false);

  return (
    <>
      <Header />
      <main className="main-content">{children}</main>
      <Fab onClick={() => setShowWorkoutModal(true)} />
      <TabBar />
      {showWorkoutModal && (
        <WorkoutModal
          onClose={() => setShowWorkoutModal(false)}
          onSaved={() => window.location.reload()} // или обновить данные через контекст
        />
      )}
    </>
  );
};

export default Layout;
