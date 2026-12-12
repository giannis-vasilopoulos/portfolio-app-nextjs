import { useEffect, type JSX } from 'react';
import type { AppProps } from 'next/app';
import { profile } from 'content-collections';
import { registerWebMcpTools } from 'lib/webmcp';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'styles/globals.css';

const PortfolioApp = ({ Component, pageProps }: AppProps): JSX.Element => {
  useEffect(() => registerWebMcpTools(profile), []);

  return <Component {...pageProps} />;
};

export default PortfolioApp;
