import HomePageClient from "./HomePageClient";


export default function HomePageComponent({ slug }: { slug?: string | any }) {
    return <HomePageClient slug={slug} />;
}
