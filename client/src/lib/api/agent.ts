import axios from "axios";
import { store } from "../store/store";
import { toast } from "react-toastify";
import { router } from "../../app/routes/Routes";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const agent = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
});

agent.interceptors.request.use(async (config) => {
  store.UIStore.isBusy();
  return config;
});

agent.interceptors.response.use(
  async (response) => {
    try {
      await sleep(1000);
      return response;
    } finally {
      store.UIStore.isIdle();
    }
  },
  (error) => {
    console.log("Error intercepted in agent.ts", error);
    store.UIStore.isIdle();
    if (!error.response) return Promise.reject(error);
    const { status, data } = error.response;
    switch (status) {
      case 400:
        if (data?.errors) {
          const modelStateErrors: string[] = [];
          for (const key in data.errors) {
            if (data.errors[key]) {
              modelStateErrors.push(data.errors[key]);
            }
          }
          const messages = modelStateErrors.flat();
          if (error.config?.url !== "/account/register") {
            toast.error(messages.join("\n"));
          }
          throw messages;
        } else {
          toast.error(typeof data === "string" ? data : data?.title || "Bad request");
        }
        break;
      case 401:
        toast.error("Unauthorized");
        break;
      case 404:
        //toast.error("Not Found");
        router.navigate("/not-found");
        break;
      case 500:
        //toast.error("Server Error");
        router.navigate("/server-error", { state: { error: data } });
        break;
      default:
        break;
    }
    return Promise.reject(error);
  },
);
export default agent;
