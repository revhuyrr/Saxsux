export default function AboutPage() {
  return (
    <div className="cx-about-page">
      <div className="max-w-md text-center">
        <h1 className="text-3xl font-bold mb-4">About Chutxani</h1>
        <p className="mb-4">
          Chutxani brings together anime discovery, episode guides, watch progress, and a calm, light-pink glass-inspired interface. Catalog details and airing schedules are provided by AniList.
        </p>
        <p className="mb-4">Episode and video availability depends on the server and third-party providers configured for this deployment. Configure only sources and content you are authorized to access.</p>
        <a
          href="https://github.com/revhuyrr/Saxsux"
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-400 hover:underline"
        >
          View the Chutxani source
        </a>
      </div>
    </div>
  );
}
