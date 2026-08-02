import axios from "axios";

const BASE_URL = "https://querycraft-4.onrender.com/generate-sql";

export interface GenerateSqlRequest {
  description: string;
  tableHint?: string;
  dialect: string;
}

export interface GenerateSqlResponse {
  sql: string;
  explanation: string;
}

export async function generateSql(
  payload: GenerateSqlRequest
): Promise<GenerateSqlResponse> {
  const { data } = await axios.post<GenerateSqlResponse>(
    `${BASE_URL}/generate-sql`,
    payload
  );
  return data;
}
