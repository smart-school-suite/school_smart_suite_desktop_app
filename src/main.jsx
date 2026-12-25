import "bootstrap/dist/js/bootstrap.bundle.min.js";
import React from "react";
import ReactDOM from "react-dom/client";
import "../node_modules/bootstrap/dist/css/bootstrap.min.css";
import "./styles/global.css";
import "./styles/pageHeader.css";
import "./styles/responsive.css";
import "./styles/richText.css";
import "./styles/utility.css";
//import "./styles/component.css"
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";
import { AuthProvider } from "./context/authContext";
import i18n from "./i18n";
import LanguageSync from "./components/Language/LanguageSync";
import UpdateNotice from "./components/DesktopUpdate/UpdateNotice";
import NetworkStatusToast from "./components/Network/NetworkStatusToast";
import Links from "./routers/Links";
import { persistor, store } from "./store/store";

const applyLanguage = () => {
  const language = store.getState().language?.language;
  if (language && i18n.language !== language) i18n.changeLanguage(language);
};
applyLanguage();
store.subscribe(applyLanguage);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      refetchOnWindowFocus: true,
    },
    mutations: {
    },
  },
});

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <LanguageSync />
        <AuthProvider>
          <QueryClientProvider client={queryClient}>
            <Links />
            <NetworkStatusToast />
            <UpdateNotice />
          </QueryClientProvider>
        </AuthProvider>
      </PersistGate>
    </Provider>
  </React.StrictMode>
);
