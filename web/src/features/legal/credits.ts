import credits from '@/data/image-credits.json';
import { seedRocks } from '@/features/catalog/seed';

export type ImageCredit = {
  rockId: string;
  title: string;
  author: string;
  license: string;
  licenseUrl: string;
  source: string;
};

export type CreditRow = ImageCredit & { rockName: string };

export function joinCreditsWithRocks(
  list: readonly ImageCredit[],
  rocks: readonly { id: string; name: string }[],
): CreditRow[] {
  const names = new Map(rocks.map((rock) => [rock.id, rock.name]));
  return list.map((credit) => {
    const rockName = names.get(credit.rockId);
    if (!rockName) {
      throw new Error(`Crédito fotográfico sin roca en el catálogo: ${credit.rockId}`);
    }
    return { ...credit, rockName };
  });
}

export const creditRows: CreditRow[] = joinCreditsWithRocks(credits, seedRocks);
