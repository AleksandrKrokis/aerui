# AeroUI - Aerospike Admin GUI

Полноценная админка для Aerospike в стиле Redis Insight.

## Возможности

- **Browser**: Просмотр namespaces, sets и records
- **CRUD операции**: Создание, чтение, обновление и удаление записей
- **Monitoring**: Мониторинг кластера и статистика namespaces
- **Query Builder**: Выполнение запросов с использованием secondary indexes

## Технологии

### Frontend
- Vue 3 + TypeScript
- Vite
- Tailwind CSS
- Vue Router
- Pinia (state management)
- Heroicons

### Backend
- Node.js + TypeScript
- Express
- Aerospike Node.js Client

## Быстрый старт

### Вариант 1: Docker Compose (рекомендуется)

```bash
# Запустить всё (Aerospike + Backend + Frontend)
docker-compose up -d

# Проверить логи
docker-compose logs -f

# Остановить
docker-compose down
```

После запуска:
- Frontend: http://localhost:5173
- Backend API: http://localhost:3001
- Aerospike: localhost:3000

### Вариант 2: Локальная разработка

#### 1. Запустить Aerospike

```bash
docker run -d --name aerospike -p 3000:3000 aerospike/aerospike-server
```

#### 2. Backend

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

#### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

## Структура проекта

```
aerui/
├── backend/           # Node.js backend
│   ├── src/
│   │   ├── routes/   # API endpoints
│   │   ├── config.ts
│   │   ├── aerospike-client.ts
│   │   └── index.ts
│   └── package.json
├── frontend/          # Vue 3 frontend
│   ├── src/
│   │   ├── api/      # API клиент
│   │   ├── components/
│   │   ├── views/
│   │   ├── stores/   # Pinia stores
│   │   └── router/
│   └── package.json
└── docker-compose.yml
```

## API Endpoints

### Cluster
- `GET /api/cluster/info` - Информация о кластере
- `GET /api/cluster/stats` - Статистика кластера
- `GET /api/cluster/namespaces` - Список namespaces
- `GET /api/cluster/namespaces/:namespace` - Информация о namespace
- `GET /api/cluster/namespaces/:namespace/sets` - Список sets

### Records
- `GET /api/records/scan` - Сканирование записей
- `POST /api/records/get` - Получить запись
- `POST /api/records/put` - Создать/обновить запись
- `POST /api/records/delete` - Удалить запись
- `POST /api/records/query` - Выполнить запрос
- `GET /api/records/indexes` - Получить secondary indexes

## Конфигурация

### Backend (.env)

```env
PORT=3001
AEROSPIKE_HOST=localhost
AEROSPIKE_PORT=3000
AEROSPIKE_NAMESPACE=test
```

### Frontend (.env)

```env
VITE_API_URL=http://localhost:3001
```

## Разработка

### Backend

```bash
cd backend
npm run dev     # Запуск в режиме разработки
npm run build   # Сборка для production
npm start       # Запуск production версии
```

### Frontend

```bash
cd frontend
npm run dev     # Запуск в режиме разработки
npm run build   # Сборка для production
npm run preview # Предпросмотр production версии
```

## Примеры использования

### Создание записи

1. Перейдите в раздел "Browser"
2. Выберите namespace и set
3. Нажмите "+ New Record"
4. Введите key и добавьте bins
5. Нажмите "Save"

### Выполнение запроса

1. Перейдите в раздел "Query"
2. Выберите namespace
3. Введите bin name (для которого есть secondary index)
4. Опционально введите value для фильтрации
5. Нажмите "Execute Query"

### Мониторинг

1. Перейдите в раздел "Monitoring"
2. Просмотрите информацию о кластере и нодах
3. Выберите namespace для просмотра детальной статистики

## Лицензия

MIT
