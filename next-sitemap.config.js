/** @type {import('next-sitemap').IConfig} */
module.exports = {
    siteUrl: "https://www.yumdut.com",
    generateRobotsTxt: true,
    sitemapSize: 7000,
    changefreq: "daily",
    priority: 0.7,
    generateIndexSitemap: false,
    exclude: ["/admin/*", "/seller/*", "/address", "/approval", "/cart", "/demo-payment", "/live", "/notifications", "/orders", "/profile", '/seller-registration'],
    robotsTxtOptions: {
        policies: [
            { userAgent: "*", allow: "/" },
            { userAgent: "*", disallow: ["/admin", "/seller", "/address", "/approval", "/cart", "/demo-payment", "/live", "/notifications", "/orders", "/profile", '/seller-registration'] },
        ],
    },
};
