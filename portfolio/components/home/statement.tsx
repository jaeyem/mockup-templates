import { Tag } from "@/components/ui/tag";
import { techStack } from "@/lib/site";

/** The one big sentence, then the tools we build with, front end to hosting. */
export function Statement() {
  return (
    <section aria-labelledby="statement-heading" className="container-page section">
      <h2 id="statement-heading" className="type-heading max-w-[22ch] text-4xl">
        When someone hears about your business, they look you up. If nothing comes up, they call the next one.
      </h2>
      <div className="mt-12 md:mt-16">
        <h3 className="text-lg font-medium">What we build with</h3>
        <dl className="mt-6 grid gap-x-10 gap-y-8 border-t border-line pt-8 md:grid-cols-2 xl:grid-cols-4">
          {techStack.map(({ group, items }) => (
            <div key={group}>
              <dt className="text-sm text-muted">{group}</dt>
              <dd className="mt-3">
                <ul className="flex flex-wrap gap-2">
                  {items.map((name) => (
                    <li key={name}>
                      <Tag>{name}</Tag>
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
