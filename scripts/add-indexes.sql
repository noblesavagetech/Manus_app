-- Performance Optimization Indexes for BBA Services Platform
-- These indexes improve query performance for frequently accessed data

-- Client lookup indexes
CREATE INDEX IF NOT EXISTS idx_clients_user_id ON clients(user_id);
CREATE INDEX IF NOT EXISTS idx_clients_email ON clients(email);
CREATE INDEX IF NOT EXISTS idx_clients_ssn ON clients(ssn);
CREATE INDEX IF NOT EXISTS idx_clients_ein ON clients(ein);
CREATE INDEX IF NOT EXISTS idx_clients_type_user ON clients(client_type, user_id);

-- Document processing indexes
CREATE INDEX IF NOT EXISTS idx_documents_user_id ON documents(user_id);
CREATE INDEX IF NOT EXISTS idx_documents_client_id ON documents(client_id);
CREATE INDEX IF NOT EXISTS idx_documents_status ON documents(status);
CREATE INDEX IF NOT EXISTS idx_documents_type ON documents(document_type);
CREATE INDEX IF NOT EXISTS idx_documents_created ON documents(created_at);

-- Tax return indexes
CREATE INDEX IF NOT EXISTS idx_tax_returns_user_id ON tax_returns(user_id);
CREATE INDEX IF NOT EXISTS idx_tax_returns_client_id ON tax_returns(client_id);
CREATE INDEX IF NOT EXISTS idx_tax_returns_status ON tax_returns(status);
CREATE INDEX IF NOT EXISTS idx_tax_returns_year ON tax_returns(tax_year);

-- Bookkeeping account indexes
CREATE INDEX IF NOT EXISTS idx_accounts_client_id ON accounts(client_id);
CREATE INDEX IF NOT EXISTS idx_accounts_type ON accounts(account_type);
CREATE INDEX IF NOT EXISTS idx_accounts_active ON accounts(is_active);

-- Transaction indexes (critical for performance)
CREATE INDEX IF NOT EXISTS idx_transactions_client_id ON bookkeeping_transactions(client_id);
CREATE INDEX IF NOT EXISTS idx_transactions_date ON bookkeeping_transactions(transaction_date);
CREATE INDEX IF NOT EXISTS idx_transactions_category ON bookkeeping_transactions(category);
CREATE INDEX IF NOT EXISTS idx_transactions_client_date ON bookkeeping_transactions(client_id, transaction_date);
CREATE INDEX IF NOT EXISTS idx_transactions_debit_account ON bookkeeping_transactions(debit_account_id);
CREATE INDEX IF NOT EXISTS idx_transactions_credit_account ON bookkeeping_transactions(credit_account_id);

-- Bank connection indexes
CREATE INDEX IF NOT EXISTS idx_bank_connections_client_id ON bank_connections(client_id);
CREATE INDEX IF NOT EXISTS idx_bank_connections_status ON bank_connections(status);

-- KPI snapshot indexes
CREATE INDEX IF NOT EXISTS idx_kpi_client_date ON kpi_snapshots(client_id, snapshot_date);
CREATE INDEX IF NOT EXISTS idx_kpi_user_date ON kpi_snapshots(user_id, snapshot_date);

-- Cash flow forecast indexes
CREATE INDEX IF NOT EXISTS idx_cash_flow_client_date ON cash_flow_forecasts(client_id, forecast_date);
CREATE INDEX IF NOT EXISTS idx_cash_flow_user_date ON cash_flow_forecasts(user_id, forecast_date);

-- Reconciliation indexes
CREATE INDEX IF NOT EXISTS idx_reconciliations_client_id ON reconciliations(client_id);
CREATE INDEX IF NOT EXISTS idx_reconciliations_account_id ON reconciliations(account_id);
CREATE INDEX IF NOT EXISTS idx_reconciliations_status ON reconciliations(status);

-- AI learning data indexes
CREATE INDEX IF NOT EXISTS idx_ai_learning_client_id ON ai_learning_data(client_id);
CREATE INDEX IF NOT EXISTS idx_ai_learning_type ON ai_learning_data(learning_type);

-- Composite indexes for common query patterns
CREATE INDEX IF NOT EXISTS idx_documents_user_status ON documents(user_id, status);
CREATE INDEX IF NOT EXISTS idx_returns_user_year ON tax_returns(user_id, tax_year);
CREATE INDEX IF NOT EXISTS idx_transactions_client_category ON bookkeeping_transactions(client_id, category);
