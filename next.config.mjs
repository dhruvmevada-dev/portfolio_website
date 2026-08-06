// /** @type {import('next').NextConfig} */
// const nextConfig = {
//   // Static export so this can be uploaded directly to Hostinger shared hosting
//   // (or any static host) as plain HTML/CSS/JS with zero server required.
//   // If you deploy on Hostinger's Node.js hosting instead, you can delete the
//   // "output: export" line and run `next start`.
//   // output: "export",
//   images: {
//     unoptimized: true, // required for static export — Next's image optimizer needs a server
//   },
//   trailingSlash: true, // avoids 404s on static hosts that expect /page/index.html
// };

// export default nextConfig;

// import('@opennextjs/cloudflare').then(m => m.initOpenNextCloudflareForDev());


/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  images: {
    unoptimized: true,
  },
  trailingSlash: true,
};

export default nextConfig;