import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../../services/api";
import { toast } from "react-toastify";

const TicketDetail = () => {
  const { id } = useParams();
  const [ticket, setTicket] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    fetchTicket();
    fetchComments();
  }, [id]);

  const fetchTicket = async () => {
    try {
      const res = await api.get(`/tickets/${id}`);
      setTicket(res.data);
      setStatus(res.data.status);
    } catch (err) {
      toast.error("Ошибка загрузки тикета");
    }
  };

  const fetchComments = async () => {
    try {
      const res = await api.get(`/tickets/${id}/comments`);
      setComments(res.data);
    } catch (err) {
      toast.error("Ошибка загрузки комментариев");
    }
  };

  const updateStatus = async () => {
    try {
      await api.put(`/tickets/${id}`, { ...ticket, status });
      toast.success("Статус обновлён");
      fetchTicket();
    } catch (err) {
      toast.error("Ошибка обновления");
    }
  };

  const addComment = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/tickets/${id}/comments`, { content: newComment });
      setNewComment("");
      fetchComments();
      toast.success("Комментарий добавлен");
    } catch (err) {
      toast.error("Ошибка");
    }
  };

  if (!ticket) return <div>Загрузка...</div>;

  return (
    <div>
      <h2>Тикет #{ticket.id}</h2>
      <div className="ticket-detail">
        <p>
          <strong>Заголовок:</strong> {ticket.title}
        </p>
        <p>
          <strong>Описание:</strong> {ticket.description}
        </p>
        <p>
          <strong>Категория:</strong> {ticket.category}
        </p>
        <p>
          <strong>Приоритет:</strong> {ticket.priority}
        </p>
        <p>
          <strong>Статус:</strong>
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="open">Открыт</option>
            <option value="in_progress">В работе</option>
            <option value="closed">Закрыт</option>
          </select>
          <button onClick={updateStatus}>Обновить статус</button>
        </p>
      </div>

      <div className="comments">
        <h3>Комментарии</h3>
        {comments.map((c) => (
          <div key={c.id} className="comment">
            <strong>Пользователь {c.userId}:</strong> {c.content}
            <div className="date">{new Date(c.createdAt).toLocaleString()}</div>
          </div>
        ))}
        <form onSubmit={addComment}>
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Ваш комментарий"
            rows="3"
            required
          />
          <button type="submit">Отправить</button>
        </form>
      </div>
    </div>
  );
};

export default TicketDetail;
