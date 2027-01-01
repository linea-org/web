import { Button } from "@/components/landing/button";
import { PLATFORM_URL } from "@/lib/docs";

/** The one thing every page asks for. */
export function Waitlist() {
  return (
    <Button href={PLATFORM_URL} externalIcon={false} className="h-11! px-5!">
      Join the waitlist
    </Button>
  );
}
