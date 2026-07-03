CREATE TABLE IF NOT EXISTS objetivos (
    id SERIAL PRIMARY KEY,
    objetivo_principal TEXT,
    objetivos_secundarios TEXT[],
    acoes_estrategicas TEXT[],
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
