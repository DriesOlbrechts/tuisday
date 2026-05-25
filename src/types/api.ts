export interface BoardUsersResponse {
  data: { boards: { subscribers: { id: string; name: string }[] }[] };
}

export interface MeResponse {
  data: { me: { id: string; name: string } };
}
