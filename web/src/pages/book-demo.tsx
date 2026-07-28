import type { GetStaticProps, NextPage } from 'next';
import Head from 'next/head';
import dynamic from 'next/dynamic';
import { generateNextSeo } from 'next-seo/pages';
import { fetchGlobal } from '@/repositories/globalRepository';
import { logger } from '@/utils/logger';
import { getCalendlyLink } from '@/lib/calendly';
import type { GlobalDTO } from '@/types/pages';

const InlineWidget = dynamic(() => import('react-calendly').then((mod) => mod.InlineWidget), {
  ssr: false,
});

interface BookDemoPageProps {
  globalData: GlobalDTO;
}

const BookDemoPage: NextPage<BookDemoPageProps> = () => {
  return (
    <>
      <Head>
        {generateNextSeo({
          title: 'Book a Demo',
          description: 'Schedule a time to see Care Collaborator in action.',
        })}
      </Head>

      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <h1 className="font-heading text-[32px] font-semibold leading-tight text-text-dark sm:text-[40px]">
          Book a demo
        </h1>
        <p className="mt-3 max-w-xl font-body text-[16px] text-text-body">
          Pick a time that works for you and we&apos;ll walk you through Care Collaborator.
        </p>

        <div className="mt-10 overflow-hidden rounded-[24px] border border-border">
          <InlineWidget url={getCalendlyLink()} styles={{ height: '700px' }} />
        </div>
      </div>
    </>
  );
};

export const getStaticProps: GetStaticProps<BookDemoPageProps> = async () => {
  try {
    const globalData = await fetchGlobal();
    return {
      props: { globalData },
      revalidate: 86400,
    };
  } catch (error) {
    logger.error('Failed to fetch global data for book-demo page', { error });
    return { notFound: true };
  }
};

export default BookDemoPage;
