const BASE = "/api/baserow";
const TABLE = process.env.NEXT_PUBLIC_BASEROW_TABLE_ID as string;

function headers(json = false): HeadersInit {
  const h: Record<string, string> = {};
  if (json) h["Content-Type"] = "application/json";
  return h;
}

export type Row = {
  id: number;
  Name: string;
  Content?: string;
  Type: "Folder" | "Note";
  Parent_Name?: string;
  Created_At?: string;
  Last_Modified?: string;
};

type ListResponse = { count: number; results: Row[]; next: string | null };

export async function listRows(size = 200, page = 1) {
  const url = `${BASE}/database/rows/table/${TABLE}/?user_field_names=true&size=${size}&page=${page}&order_by=Name`;
  const res = await fetch(url, { headers: headers() });
  if (!res.ok) throw new Error(`List failed ${res.status}`);
  return res.json() as Promise<ListResponse>;
}

export async function getAllRows(): Promise<Row[]> {
  let page = 1, out: Row[] = [];
  for (;;) {
    const data = await listRows(200, page);
    out = out.concat(data.results);
    if (!data.next) break;
    page++;
  }
  return out;
}

export async function createRow(payload: Partial<Row>): Promise<Row> {
  const res = await fetch(`${BASE}/database/rows/table/${TABLE}/?user_field_names=true`, {
    method: "POST",
    headers: headers(true),
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`Create failed ${res.status}`);
  return res.json();
}

export async function patchRow(id: number, payload: Partial<Row>): Promise<Row> {
  const res = await fetch(`${BASE}/database/rows/table/${TABLE}/${id}/?user_field_names=true`, {
    method: "PATCH",
    headers: headers(true),
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`Patch failed ${res.status}`);
  return res.json();
}

export async function deleteRow(id: number): Promise<void> {
  const res = await fetch(`${BASE}/database/rows/table/${TABLE}/${id}/?user_field_names=true`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error(`Delete failed ${res.status}`);
}
