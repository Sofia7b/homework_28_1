import { useEffect, useState } from "react";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";

const schema = Yup.object({
  text: Yup.string()
    .trim()
    .min(5, "Мінімум 5 символів")
    .required("Це поле обов'язкове"),
});

const uid = () => Math.random().toString(36).slice(2, 9);

export default function App() {
  const [todos, setTodos] = useState([]);
  const [filter, setFilter] = useState("all"); 

  useEffect(() => {
    const raw = localStorage.getItem("todos_formik_demo");
    if (raw) {
      try {
        setTodos(JSON.parse(raw));
      } catch {}
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("todos_formik_demo", JSON.stringify(todos));
  }, [todos]);

  const visible = todos.filter((t) =>
    filter === "all" ? true : filter === "active" ? !t.done : t.done
  );

  const toggle = (id) =>
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );

  const removeItem = (id) =>
    setTodos((prev) => prev.filter((t) => t.id !== id));

  const clearCompleted = () =>
    setTodos((prev) => prev.filter((t) => !t.done));

  return (
    <div className="container">
      <h1>TODO List</h1>
      <p className="muted">Валідація: мінімум 5 символів</p>

      <Formik
        initialValues={{ text: "" }}
        validationSchema={schema}
        onSubmit={(values, helpers) => {
          const newTodo = {
            id: uid(),
            text: values.text.trim(),
            done: false,
          };
          setTodos((prev) => [newTodo, ...prev]);
          helpers.resetForm();
        }}
      >
        {({ isSubmitting, isValid, dirty }) => (
          <Form className="row">
            <div className="grow">
              <Field
                name="text"
                placeholder="Що потрібно зробити? (мін. 5 символів)"
                className="input"
              />
              <ErrorMessage name="text" component="div" className="error" />
            </div>
            <button
              type="submit"
              className="btn"
              disabled={isSubmitting || !isValid || !dirty}
              title={!dirty ? "Введіть текст" : !isValid ? "Невалідно" : ""}
            >
              Додати
            </button>
          </Form>
        )}
      </Formik>

      <div className="toolbar">
        <div className="filters">
          {["all", "active", "done"].map((f) => (
            <button
              key={f}
              className={`chip ${filter === f ? "chip--active" : ""}`}
              onClick={() => setFilter(f)}
            >
              {f === "all" ? "Усі" : f === "active" ? "Активні" : "Виконані"}
            </button>
          ))}
        </div>
        <button className="link" onClick={clearCompleted}>
          Прибрати виконані
        </button>
      </div>

      <ul className="list">
        {visible.length === 0 && (
          <li className="empty">Поки що порожньо</li>
        )}
        {visible.map((t) => (
          <li key={t.id} className="item">
            <label className="left">
              <input
                type="checkbox"
                checked={t.done}
                onChange={() => toggle(t.id)}
              />
              <span className={t.done ? "done" : ""}>{t.text}</span>
            </label>
            <button className="danger" onClick={() => removeItem(t.id)}>
              Видалити
            </button>
          </li>
        ))}
      </ul>

      <div className="footer">
        Всього: {todos.length} • Активні: {todos.filter((t) => !t.done).length}
      </div>
    </div>
  );
}
