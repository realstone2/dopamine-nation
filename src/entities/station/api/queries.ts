import { queryOptions } from "@tanstack/react-query";
import { createClient } from "@/shared/api/supabase-client";

export const stationQueries = {
  list: () =>
    queryOptions({
      queryKey: ["station", "list"],
      queryFn: async () => {
        const supabase = createClient();
        const { data, error } = await supabase
          .from("stations")
          .select("*, station_members(count)")
          .order("created_at", { ascending: false });
        if (error) throw error;
        return data;
      },
    }),

  detail: (id: string) =>
    queryOptions({
      queryKey: ["station", id],
      queryFn: async () => {
        const supabase = createClient();
        const { data, error } = await supabase
          .from("stations")
          .select("*")
          .eq("id", id)
          .single();
        if (error) throw error;
        return data;
      },
    }),

  members: (stationId: string) =>
    queryOptions({
      queryKey: ["station", stationId, "members"],
      queryFn: async () => {
        const supabase = createClient();
        const { data, error } = await supabase
          .from("station_members")
          .select("*, users(nickname, avatar_url)")
          .eq("station_id", stationId);
        if (error) throw error;
        return data;
      },
    }),
};
