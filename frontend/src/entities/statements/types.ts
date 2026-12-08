export interface StatementSummary {
  file_id: string;
  filename: string;
  statement_date: string;
  period_covered: string;
  previous_balance: string;
  paid_in: string;
  withdrawn: string;
  new_balance: string;
}

export type tStatementTransaction = string[];

export interface Statement {
  id: string;
  name: string;
  bank: string;
  latest_statement?: StatementSummary;
}

export interface StatementDetails {
  summary: StatementSummary;
  transactions: tStatementTransaction[];
}

export interface ListFilters {
  name?: string;
}
