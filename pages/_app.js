import { Archivo, Averia_Serif_Libre } from "next/font/google";
import Head from "next/head";
import GlobalStyle from "../styles";
import { SITE_DESCRIPTION, pageTitle } from "@/utils/site";
import { SWRConfig } from "swr";
import { StyleSheetManager } from "styled-components";
import { SessionProvider } from "next-auth/react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

/* content: activity names, values, text, header – label: the interface around it */
const fontContent = Archivo({
  weight: "variable",
  subsets: ["latin"],
  display: "swap",
});

const fontLabel = Averia_Serif_Libre({
  weight: ["400", "700"],
  subsets: ["latin"],
  display: "swap",
});

/* errors (e.g. 401, 404) end up in SWR's `error`, not in `data` */
const fetcher = async (url) => {
  const response = await fetch(url);
  if (!response.ok) {
    const error = new Error(`Request failed: ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return response.json();
};

export default function App({
  Component,
  pageProps: { session, ...pageProps },
}) {
  return (
    <>
      {/* defaults – pages override the title via PageLayout (same key) */}
      <Head>
        <title key="title">{pageTitle()}</title>
        <meta name="description" content={SITE_DESCRIPTION} key="description" />
        <meta name="viewport" content="width=device-width, initial-scale=1" key="viewport" />
        <meta name="theme-color" content="#efe8d8" />
      </Head>
      <GlobalStyle
        $fontContent={fontContent.style.fontFamily}
        $fontLabel={fontLabel.style.fontFamily}
      />
      <SWRConfig value={{ fetcher }}>
        <StyleSheetManager
          shouldForwardProp={(prop) =>
            prop !== "category" && prop !== "isJoined"
          }
        >
          <SessionProvider session={session}>
            <ToastContainer />
            <Component {...pageProps} />
          </SessionProvider>
        </StyleSheetManager>
      </SWRConfig>
    </>
  );
}
