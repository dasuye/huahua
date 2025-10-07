import Head from 'next/head';
import CanvasApp from '../components/CanvasApp';

export default function Home() {
  return (
    <div>
      <Head>
        <title>AI Canvas - Smart Drawing App</title>
        <meta name="description" content="A responsive canvas drawing application" />
        <link rel="stylesheet" href="https://cdn.concisecss.com/concise.min.css" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <CanvasApp />
    </div>
  );
}