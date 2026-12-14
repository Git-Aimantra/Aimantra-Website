"use client";

import { useEffect, useState } from "react";
import {
  createProject,
  deleteProject,
  fetchProjects,
  updateProject,
} from "../../axios";
import AdminShell from "./AdminShell";

const EMPTY = {
  id: "",
  name: "",
  short: "",
  sector: "",
  type: "",
  year: "Live",
  summary: "",
  built: "",
  services: "",
  note: "",
  url: "",
  host: "",
  caseStudy: "",
  desktop: "",
  mobile: "",
  reel: "",
  poster: "",
  alt: "",
  mobileAlt: "",
  sort_order: 0,
  is_active: true,
};

function linesToList(text) {
  return String(text || "")
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
}

export default function AdminProjects() {
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(false);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  const load = () =>
    fetchProjects({ all: true })
      .then(setRows)
      .catch((e) => setError(e.message));

  useEffect(() => {
    load();
  }, []);

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((p) => ({ ...p, [name]: type === "checkbox" ? checked : value }));
  };

  const reset = () => {
    setForm(EMPTY);
    setEditing(false);
  };

  const onEdit = (row) => {
    setEditing(true);
    setForm({
      id: row.id || "",
      name: row.name || "",
      short: row.short || "",
      sector: row.sector || "",
      type: row.type || "",
      year: row.year || "Live",
      summary: row.summary || "",
      built: Array.isArray(row.built) ? row.built.join("\n") : "",
      services: Array.isArray(row.services) ? row.services.join("\n") : "",
      note: row.note || "",
      url: row.url || "",
      host: row.host || "",
      caseStudy: row.caseStudy || "",
      desktop: row.desktop || "",
      mobile: row.mobile || "",
      reel: row.reel || "",
      poster: row.poster || "",
      alt: row.alt || "",
      mobileAlt: row.mobileAlt || "",
      sort_order: row.sort_order ?? 0,
      is_active: Boolean(row.is_active),
    });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setMsg("");
    setError("");
    const payload = {
      ...form,
      built: linesToList(form.built),
      services: linesToList(form.services),
      sort_order: Number(form.sort_order) || 0,
    };
    try {
      if (editing) await updateProject(form.id, payload);
      else await createProject(payload);
      setMsg(editing ? "Project saved." : "Project created.");
      reset();
      await load();
    } catch (err) {
      setError(err.response?.data ? JSON.stringify(err.response.data) : err.message);
    }
  };

  const onDelete = async (slug) => {
    if (!window.confirm(`Delete project “${slug}”?`)) return;
    try {
      await deleteProject(slug);
      if (editing && form.id === slug) reset();
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <AdminShell title="Projects" subtitle="Portfolio projects shown on the public site.">
      {msg && <p className="portal__msg portal__msg--ok">{msg}</p>}
      {error && <p className="portal__msg portal__msg--err">{error}</p>}

      <form className="portal__form" onSubmit={onSubmit}>
        <h2 className="t-h3">{editing ? "Edit project" : "Add project"}</h2>
        <div className="portal__form-grid">
          <label className="field">
            <span className="field__label">Slug / id *</span>
            <input className="input" name="id" value={form.id} onChange={onChange} required disabled={editing} />
          </label>
          <label className="field">
            <span className="field__label">Name *</span>
            <input className="input" name="name" value={form.name} onChange={onChange} required />
          </label>
          {["short", "sector", "type", "year", "url", "host", "caseStudy", "desktop", "mobile", "reel", "poster", "alt", "mobileAlt", "note"].map(
            (name) => (
              <label className="field" key={name}>
                <span className="field__label">{name === "caseStudy" ? "projectPage" : name}</span>
                <input className="input" name={name} value={form[name]} onChange={onChange} placeholder={name === "caseStudy" ? "/projects/…" : undefined} />
              </label>
            )
          )}
          <label className="field">
            <span className="field__label">Sort order</span>
            <input className="input" type="number" name="sort_order" value={form.sort_order} onChange={onChange} />
          </label>
          <label className="field field--full">
            <span className="field__label">Summary</span>
            <textarea className="input" name="summary" rows={3} value={form.summary} onChange={onChange} />
          </label>
          <label className="field field--full">
            <span className="field__label">Built (one per line)</span>
            <textarea className="input" name="built" rows={4} value={form.built} onChange={onChange} />
          </label>
          <label className="field field--full">
            <span className="field__label">Services (one per line)</span>
            <textarea className="input" name="services" rows={3} value={form.services} onChange={onChange} />
          </label>
          <label className="field">
            <span className="field__label">
              <input type="checkbox" name="is_active" checked={form.is_active} onChange={onChange} /> Active
            </span>
          </label>
        </div>
        <div className="portal__actions">
          <button type="submit" className="btn btn--brand">
            {editing ? "Save" : "Create"}
          </button>
          {editing && (
            <button type="button" className="btn btn--ghost" onClick={reset}>
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="portal__table-wrap">
        <table className="portal__table">
          <thead>
            <tr>
              <th>Slug</th>
              <th>Name</th>
              <th>Sector</th>
              <th>Active</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>{row.id}</td>
                <td>{row.name}</td>
                <td>{row.sector}</td>
                <td>{row.is_active ? "Yes" : "No"}</td>
                <td>
                  <div className="portal__actions">
                    <button type="button" className="btn btn--ghost btn--sm" onClick={() => onEdit(row)}>
                      Edit
                    </button>
                    <button type="button" className="btn btn--ghost btn--sm" onClick={() => onDelete(row.id)}>
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
