import { NextRequest, NextResponse } from 'next/server'

interface RouteParams {
  params: Promise<{ name: string }>
}

const SAMPLES: Record<string, { fileName: string; mime: string; content: string }> = {
  'vendas-trimestral': {
    fileName: 'vendas-trimestral.csv',
    mime: 'text/csv',
    content: `Mes,Regiao,Produto,Vendas,Custo,Lucro
Jan/2024,Sudeste,Notebook,124500,89200,35300
Jan/2024,Sul,Notebook,78300,56100,22200
Fev/2024,Sudeste,Notebook,142800,102000,40800
Fev/2024,Nordeste,Notebook,56200,40500,15700
Mar/2024,Sudeste,Smartphone,210400,158000,52400
Mar/2024,Sul,Smartphone,132700,99800,32900
Abr/2024,Sudeste,Smartphone,245100,184200,60900
Abr/2024,Centro-Oeste,Acessorios,67800,41300,26500
Mai/2024,Sudeste,Acessorios,89400,54200,35200
Mai/2024,Nordeste,Acessorios,52300,31700,20600`,
  },
  'churn-notebook': {
    fileName: 'churn-analysis.ipynb',
    mime: 'application/json',
    content: JSON.stringify(
      {
        cells: [
          {
            cell_type: 'markdown',
            metadata: {},
            source: ['# Análise de Churn — E-commerce', '', 'Notebook demonstrativo de análise de churn.'],
          },
          {
            cell_type: 'code',
            execution_count: null,
            metadata: {},
            outputs: [],
            source: [
              'import pandas as pd\n',
              'import numpy as np\n',
              'from sklearn.ensemble import GradientBoostingClassifier\n',
              'from sklearn.model_selection import cross_val_score\n',
              '\n',
              'df = pd.read_csv("customers.csv")\n',
              'df.head()',
            ],
          },
        ],
        metadata: { kernelspec: { display_name: 'Python 3', language: 'python', name: 'python3' } },
        nbformat: 4,
        nbformat_minor: 5,
      },
      null,
      2,
    ),
  },
  preprocessing: {
    fileName: 'preprocessing.py',
    mime: 'text/x-python',
    content: `# Funcoes de pre-processamento para analise de churn
import pandas as pd
import numpy as np

def clean_missing(df: pd.DataFrame) -> pd.DataFrame:
    """Trata valores ausentes por tipo de coluna."""
    for col in df.columns:
        if df[col].dtype in (np.float64, np.int64):
            df[col] = df[col].fillna(df[col].median())
        else:
            df[col] = df[col].fillna(df[col].mode()[0])
    return df

def compute_rfm(df: pd.DataFrame) -> pd.DataFrame:
    """Calcula metricas RFM por cliente."""
    now = df['order_date'].max()
    rfm = df.groupby('customer_id').agg(
        recency=('order_date', lambda x: (now - x.max()).days),
        frequency=('order_id', 'count'),
        monetary=('amount', 'sum'),
    ).reset_index()
    return rfm
`,
  },
  'climate-viz': {
    fileName: 'climate-viz.py',
    mime: 'text/x-python',
    content: `# Visualizacao de dados climaticos
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

df = pd.read_csv("climate.csv", parse_dates=["date"])
monthly = df.resample("MS", on="date").mean()

fig, ax = plt.subplots(figsize=(12, 5))
ax.plot(monthly.index, monthly["temperature"], label="Temperatura")
ax.set_title("Temperatura media mensal")
ax.legend()
plt.tight_layout()
plt.savefig("temperature.png", dpi=120)
`,
  },
  'ecommerce-sql': {
    fileName: 'schema-ecommerce.sql',
    mime: 'application/sql',
    content: `-- Modelo de banco para e-commerce (3NF)
CREATE TABLE customers (
  id SERIAL PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(180) UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  slug VARCHAR(80) UNIQUE NOT NULL
);

CREATE TABLE products (
  id SERIAL PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  price NUMERIC(10,2) NOT NULL,
  category_id INT REFERENCES categories(id),
  stock INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);
CREATE INDEX idx_products_category ON products(category_id);

CREATE TABLE orders (
  id SERIAL PRIMARY KEY,
  customer_id INT REFERENCES customers(id),
  status VARCHAR(20) DEFAULT 'pending',
  total NUMERIC(12,2),
  created_at TIMESTAMP DEFAULT NOW()
);
CREATE INDEX idx_orders_customer ON orders(customer_id);
CREATE INDEX idx_orders_created ON orders(created_at);

CREATE TABLE order_items (
  id SERIAL PRIMARY KEY,
  order_id INT REFERENCES orders(id),
  product_id INT REFERENCES products(id),
  quantity INT NOT NULL,
  unit_price NUMERIC(10,2) NOT NULL
);

-- Consulta analitica: top produtos por faturamento
WITH product_revenue AS (
  SELECT p.name, SUM(oi.quantity * oi.unit_price) AS revenue
  FROM order_items oi
  JOIN products p ON p.id = oi.product_id
  GROUP BY p.name
)
SELECT name, revenue,
       RANK() OVER (ORDER BY revenue DESC) AS rank
FROM product_revenue
ORDER BY revenue DESC
LIMIT 10;
`,
  },
}

export async function GET(_req: NextRequest, { params }: RouteParams) {
  const { name } = await params
  const sample = SAMPLES[name]
  if (!sample) {
    return NextResponse.json({ error: 'Arquivo de exemplo não encontrado.' }, { status: 404 })
  }
  return new NextResponse(sample.content, {
    headers: {
      'Content-Type': sample.mime,
      'Content-Disposition': `attachment; filename="${sample.fileName}"`,
    },
  })
}
