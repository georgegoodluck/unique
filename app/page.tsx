import FeaturedWork from "@/components/home/FeaturedWork";
import Hero from "@/components/home/Hero";
import NewsletterSection from "@/components/home/NewsletterSection";
import ProofStrip from "@/components/home/ProofStrip";
import ReviewsTeaser from "@/components/home/ReviewsTeaser";
import { getFeaturedProjects, getReviews, getStats } from "@/lib/content";

export default async function Home() {
  const [stats, projects, reviews] = await Promise.all([
    getStats(),
    getFeaturedProjects(3),
    getReviews(),
  ]);

  return (
    <>
      <Hero />
      <ProofStrip stats={stats} />
      <FeaturedWork projects={projects} />
      <ReviewsTeaser reviews={reviews} />
      <NewsletterSection />
    </>
  );
}
