const express = require("express");
const { Pool } = require("pg");
const app = express();
app.use(express.json());
const pool = new Pool({ connectionString: process.env.DATABASE_URL || "postgres://invoicing:invoicing@localhost:5432/invoicing" });

function tenantId(req){ return Number(req.header("x-tenant-id") || 1); }

app.get("/health", async (_req,res)=>{
  try { await pool.query("SELECT 1"); res.json({status:"UP",database:"UP"}); }
  catch(e){ res.status(503).json({status:"DOWN",database:"DOWN"}); }
});

app.get("/api/customers", async (req,res)=>{
  const r=await pool.query("SELECT id,name,email,phone,address FROM customers WHERE tenant_id=$1 ORDER BY id",[tenantId(req)]);
  res.json(r.rows);
});
app.post("/api/customers", async (req,res)=>{
  const {name,email,phone,address}=req.body;
  if(!name) return res.status(400).json({error:"name is required"});
  const r=await pool.query("INSERT INTO customers(tenant_id,name,email,phone,address) VALUES($1,$2,$3,$4,$5) RETURNING id,name,email,phone,address",[tenantId(req),name,email||null,phone||null,address||null]);
  res.status(201).json(r.rows[0]);
});
app.get("/api/invoices", async (req,res)=>{
  const r=await pool.query("SELECT id,invoice_number,customer_id,status,issue_date,due_date,subtotal,tax,total FROM invoices WHERE tenant_id=$1 ORDER BY id DESC",[tenantId(req)]);
  res.json(r.rows);
});
app.post("/api/invoices", async (req,res)=>{
  const {customer_id,invoice_number,tax=0,items=[]}=req.body;
  if(!customer_id || !invoice_number || !Array.isArray(items) || !items.length) return res.status(400).json({error:"customer_id, invoice_number and items are required"});
  const subtotal=items.reduce((s,i)=>s+Number(i.quantity)*Number(i.unit_price),0);
  const total=subtotal+Number(tax);
  const client=await pool.connect();
  try{
    await client.query("BEGIN");
    const c=await client.query("SELECT id FROM customers WHERE id=$1 AND tenant_id=$2",[customer_id,tenantId(req)]);
    if(!c.rowCount) { await client.query("ROLLBACK"); return res.status(404).json({error:"customer not found"}); }
    const inv=await client.query("INSERT INTO invoices(tenant_id,customer_id,invoice_number,subtotal,tax,total) VALUES($1,$2,$3,$4,$5,$6) RETURNING *",[tenantId(req),customer_id,invoice_number,subtotal,tax,total]);
    for(const i of items) await client.query("INSERT INTO invoice_items(invoice_id,description,quantity,unit_price,total) VALUES($1,$2,$3,$4,$5)",[inv.rows[0].id,i.description,Number(i.quantity),Number(i.unit_price),Number(i.quantity)*Number(i.unit_price)]);
    await client.query("COMMIT"); res.status(201).json(inv.rows[0]);
  }catch(e){ await client.query("ROLLBACK"); res.status(500).json({error:"database error"}); } finally{ client.release(); }
});
module.exports={app,pool};