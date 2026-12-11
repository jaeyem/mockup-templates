import type { ReactNode } from "react";
import { Body, Button, Container, Head, Hr, Html, Link, Preview, Section, Text } from "@react-email/components";

/**
 * The shared frame for every email: the studio's night palette (near-black, off-white, one orange button),
 * set in system fonts because web fonts don't load in most inboxes.
 */
export const colors = {
  canvas: "#0a0a0b",
  surface: "#141416",
  line: "#26262a",
  fg: "#ededed",
  muted: "#a1a1a7",
  accent: "#ff6b2c",
  onAccent: "#0a0a0b",
};

const font = '-apple-system, BlinkMacSystemFont, "Segoe UI", "Helvetica Neue", Arial, sans-serif';

export const text = { color: colors.fg, fontFamily: font, fontSize: "16px", lineHeight: "26px", margin: "0 0 16px" };
export const small = { ...text, color: colors.muted, fontSize: "14px", lineHeight: "22px" };

export function EmailLayout({
  preview,
  heading,
  children,
  footnote,
  siteUrl,
}: {
  preview: string;
  heading: string;
  children: ReactNode;
  /** Why they got this email, in one sentence. */
  footnote: string;
  siteUrl: string;
}) {
  return (
    <Html lang="en">
      <Head>
        <meta name="color-scheme" content="dark" />
        <meta name="supported-color-schemes" content="dark" />
      </Head>
      <Preview>{preview}</Preview>
      <Body style={{ backgroundColor: colors.canvas, margin: 0, padding: "32px 12px" }}>
        <Container style={{ maxWidth: "520px", margin: "0 auto" }}>
          <Text
            style={{
              ...text,
              fontSize: "22px",
              fontWeight: 700,
              letterSpacing: "-0.03em",
              margin: "0 0 28px",
            }}
          >
            StudioVertix
            <span style={{ color: colors.accent }}>.</span>
          </Text>
          <Section
            style={{
              backgroundColor: colors.surface,
              border: `1px solid ${colors.line}`,
              borderRadius: "16px",
              padding: "32px 28px 16px",
            }}
          >
            <Text
              style={{
                ...text,
                fontSize: "26px",
                lineHeight: "32px",
                fontWeight: 700,
                letterSpacing: "-0.02em",
                margin: "0 0 20px",
              }}
            >
              {heading}
            </Text>
            {children}
          </Section>
          <Text style={{ ...small, margin: "24px 4px 0" }}>{footnote}</Text>
          <Hr style={{ borderColor: colors.line, margin: "20px 0" }} />
          <Text style={{ ...small, fontSize: "13px", margin: "0 4px" }}>
            <Link href={siteUrl} style={{ color: colors.muted, textDecoration: "underline" }}>
              StudioVertix
            </Link>{" "}
            builds websites and web apps for small businesses in the US and Australia.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

/** The one orange button, with the address underneath for clients that block buttons. */
export function EmailAction({ href, label, expires }: { href: string; label: string; expires?: string }) {
  return (
    <>
      <Section style={{ margin: "8px 0 24px" }}>
        <Button
          href={href}
          style={{
            backgroundColor: colors.accent,
            color: colors.onAccent,
            borderRadius: "999px",
            fontFamily: font,
            fontSize: "16px",
            fontWeight: 600,
            padding: "14px 26px",
            textDecoration: "none",
          }}
        >
          {label}
        </Button>
      </Section>
      {expires && <Text style={small}>{expires}</Text>}
      <Text style={{ ...small, wordBreak: "break-all" }}>
        Or paste this into your browser:{" "}
        <Link href={href} style={{ color: colors.fg }}>
          {href}
        </Link>
      </Text>
    </>
  );
}
