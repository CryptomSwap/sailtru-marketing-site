import { JsonLd } from "@/components/seo/json-ld";
import { graph, organizationNode, personNode, websiteNode } from "@/lib/schema";

export function OrganizationJsonLd() {
  return <JsonLd data={graph([organizationNode(), personNode(), websiteNode()])} />;
}
