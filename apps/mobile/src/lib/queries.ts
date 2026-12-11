import { useQuery } from "@tanstack/react-query";
import { CallDetailResponse, CallListResponse } from "@call/shared";
import { apiGet } from "./api";

export const useCalls = () =>
  useQuery({
    queryKey: ["calls"],
    queryFn: () => apiGet("/calls", CallListResponse).then((r) => r.calls),
  });

export const useCall = (id: string) =>
  useQuery({
    queryKey: ["calls", id],
    queryFn: () => apiGet(`/calls/${id}`, CallDetailResponse).then((r) => r.call),
  });