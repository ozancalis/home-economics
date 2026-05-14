import { createServer } from 'node:http';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';

const __dirname = dirname(fileURLToPath(import.meta.url));
const dataFilePath = join(__dirname, 'data', 'budget.json');
const port = Number(process.env.PORT ?? 4000);

const today = new Date().toISOString().slice(0, 10);

const defaultData = {
  transactions: [
    { id: 'tx-3', type: 'expense', title: 'Market alışverişi', category: 'Market', amount: 4200, date: today },
    { id: 'tx-4', type: 'expense', title: 'Ulaşım kartı', category: 'Ulaşım', amount: 950, date: today },
  ],
  recurringTransactions: [
    {
      id: 'rtx-1',
      type: 'income',
      title: 'Maaş',
      category: 'Maaş',
      amount: 52000,
      startDate: today,
      frequency: 'monthly',
    },
    {
      id: 'rtx-2',
      type: 'expense',
      title: 'Kira',
      category: 'Ev',
      amount: 16500,
      startDate: today,
      frequency: 'monthly',
    },
  ],
  debts: [{ id: 'debt-1', name: 'İhtiyaç kredisi', totalAmount: 84000, monthlyInstallment: 7000, remainingMonths: 12 }],
  goals: [{ id: 'goal-1', name: 'Acil durum fonu', targetAmount: 120000, currentAmount: 36000, monthlyContribution: 8000 }],
};

const collections = {
  transactions: 'tx',
  recurringTransactions: 'rtx',
  debts: 'debt',
  goals: 'goal',
};

const normalizeData = (data = {}) => ({
  transactions: Array.isArray(data.transactions) ? data.transactions : [],
  recurringTransactions: Array.isArray(data.recurringTransactions) ? data.recurringTransactions : [],
  debts: Array.isArray(data.debts) ? data.debts : [],
  goals: Array.isArray(data.goals) ? data.goals : [],
});

const createId = (prefix) => `${prefix}-${randomUUID()}`;

const readJsonBody = async (request) => {
  const chunks = [];
  for await (const chunk of request) {
    chunks.push(chunk);
  }

  const body = Buffer.concat(chunks).toString('utf8');
  return body ? JSON.parse(body) : {};
};

const ensureDataFile = async () => {
  await mkdir(dirname(dataFilePath), { recursive: true });

  try {
    await readFile(dataFilePath, 'utf8');
  } catch {
    await writeFile(dataFilePath, JSON.stringify(defaultData, null, 2), 'utf8');
  }
};

const readData = async () => {
  await ensureDataFile();
  const content = await readFile(dataFilePath, 'utf8');
  return normalizeData(JSON.parse(content));
};

const writeData = async (data) => {
  const normalizedData = normalizeData(data);
  await writeFile(dataFilePath, JSON.stringify(normalizedData, null, 2), 'utf8');
  return normalizedData;
};

const sendJson = (response, statusCode, payload) => {
  response.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  response.end(JSON.stringify(payload));
};

const sendError = (response, statusCode, message) => {
  sendJson(response, statusCode, { error: message });
};

const findCollectionRoute = (pathname) => {
  const match = pathname.match(/^\/api\/(transactions|recurring-transactions|debts|goals)(?:\/([^/]+))?$/);
  if (!match) {
    return null;
  }

  const collectionName = match[1] === 'recurring-transactions' ? 'recurringTransactions' : match[1];
  return { collectionName, id: match[2] };
};

const server = createServer(async (request, response) => {
  if (request.method === 'OPTIONS') {
    sendJson(response, 204, {});
    return;
  }

  try {
    const url = new URL(request.url ?? '/', `http://${request.headers.host}`);
    const { pathname } = url;

    if (request.method === 'GET' && pathname === '/api/health') {
      sendJson(response, 200, { ok: true });
      return;
    }

    if (request.method === 'GET' && pathname === '/api/budget') {
      sendJson(response, 200, await readData());
      return;
    }

    if (request.method === 'PUT' && pathname === '/api/budget') {
      sendJson(response, 200, await writeData(await readJsonBody(request)));
      return;
    }

    const route = findCollectionRoute(pathname);
    if (!route) {
      sendError(response, 404, 'Route not found');
      return;
    }

    const data = await readData();
    const collection = data[route.collectionName];

    if (request.method === 'POST' && !route.id) {
      const prefix = collections[route.collectionName];
      const createdItem = { ...(await readJsonBody(request)), id: createId(prefix) };
      data[route.collectionName] = [createdItem, ...collection];
      await writeData(data);
      sendJson(response, 201, createdItem);
      return;
    }

    if (request.method === 'PUT' && route.id) {
      const itemIndex = collection.findIndex((item) => item.id === route.id);
      if (itemIndex === -1) {
        sendError(response, 404, 'Item not found');
        return;
      }

      const updatedItem = { ...(await readJsonBody(request)), id: route.id };
      data[route.collectionName] = collection.map((item) => (item.id === route.id ? updatedItem : item));
      await writeData(data);
      sendJson(response, 200, updatedItem);
      return;
    }

    if (request.method === 'DELETE' && route.id) {
      data[route.collectionName] = collection.filter((item) => item.id !== route.id);
      await writeData(data);
      sendJson(response, 200, { ok: true });
      return;
    }

    sendError(response, 405, 'Method not allowed');
  } catch (error) {
    console.error(error);
    sendError(response, 500, 'Internal server error');
  }
});

await ensureDataFile();
server.listen(port, '127.0.0.1', () => {
  console.log(`Backend API running at http://127.0.0.1:${port}`);
});
