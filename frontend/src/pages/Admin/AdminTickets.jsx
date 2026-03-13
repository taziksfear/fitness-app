import React, { useEffect, useState } from "react";
import api from "../../services/api";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";

const AdminTickets = () => {
  const [tickets, setTickets] = useState([]);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    try {
      const res = await api.get("/tickets");
      setTickets(res.data);
    } catch (err) {
      toast.error("Не удалось загрузить тикеты");
    }
  };

  const filteredTickets =
    filter === "all" ? tickets : tickets.filter((t) => t.status === filter);

  return (
    <div>
      <h2>Управление тикетами</h2>
      <div className="filter-buttons">
        <button onClick={() => setFilter("all")}>Все</button>
        <button onClick={() => setFilter("open")}>Открытые</button>
        <button onClick={() => setFilter("in_progress")}>В работе</button>
        <button onClick={() => setFilter("closed")}>Закрытые</button>
      </div>
      <table className="tickets-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Заголовок</th>
            <th>Категория</th>
            <th>Приоритет</th>
            <th>Статус</th>
            <th>Дата создания</th>
            <th>Действия</th>
          </tr>
        </thead>
        <tbody>
          {filteredTickets.map((t) => (
            <tr key={t.id}>
              <td>{t.id}</td>
              <td>{t.title}</td>
              <td>{t.category}</td>
              <td>{t.priority}</td>
              <td>{t.status}</td>
              <td>{new Date(t.createdAt).toLocaleString()}</td>
              <td>
                <Link to={`/admin/tickets/${t.id}`}>Просмотр</Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default AdminTickets;
