import { pb, isPocketBaseConfigured } from "@/lib/pocketbase";
import { useQuery } from "@tanstack/react-query";

export const GET_SOURCE_AVAILABLE_KEY = "GET_SOURCE_AVAILABLE";

export const useGetSourceAvailable = () => {
  return useQuery({
    queryKey: [GET_SOURCE_AVAILABLE_KEY],
    queryFn: async () => {
      if (!isPocketBaseConfigured) {
        return true;
      }
      try {
        const records = await pb.collection("sys_source_available").getList(1, 1, {
          requestKey: null,
        });
        if (records.items && records.items.length > 0) {
          return Boolean(records.items[0].available);
        }
        return true; // Default to true if table record is empty
      } catch (error: any) {
        if (error?.status !== 0) {
          console.error("Error fetching sys_source_available:", error);
        }
        return true; // Default to true on error so stream is attempted
      }
    },
    enabled: isPocketBaseConfigured,
    initialData: isPocketBaseConfigured ? undefined : true,
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  });
};
