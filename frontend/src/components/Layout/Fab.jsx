import React from "react";
import { FaPlus } from "react-icons/fa";

const Fab = ({ onClick }) => {
  return (
    <button className="fab" onClick={onClick}>
      <FaPlus />
    </button>
  );
};

export default Fab;
