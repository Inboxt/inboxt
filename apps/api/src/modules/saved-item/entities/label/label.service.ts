import { HttpStatus, Injectable } from '@nestjs/common';

import { createLabelSchema, updateLabelSchema } from '@inboxt/common';
import { Prisma } from '@inboxt/prisma';

import { SavedItemStatus } from '~common/enums/saved-item-status.enum';
import { AppException } from '~common/utils/app-exception';
import { PrismaService } from '~modules/prisma/prisma.service';

@Injectable()
export class LabelService {
	constructor(private readonly prisma: PrismaService) {}

	async get(userId: string, query: Prisma.labelFindFirstArgs) {
		return this.prisma.label.findFirst({ ...query, where: { ...query.where, userId } });
	}

	async getMany(userId: string, query: Prisma.labelFindManyArgs) {
		return this.prisma.label.findMany({
			...query,
			orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
			where: { ...query.where, userId },
		});
	}

	/**
	 * Active items per label, in one query for all of them. Matches what picking the label in the UI
	 * lists (`in:inbox label:…`).
	 */
	async countActiveItems(userId: string) {
		const rows = await this.prisma.saved_item_label.groupBy({
			by: ['labelId'],
			where: { saved_item: { userId, status: SavedItemStatus.ACTIVE } },
			_count: { _all: true },
		});

		return new Map(rows.map((row) => [row.labelId, row._count._all]));
	}

	async create(userId: string, data: Omit<Prisma.labelCreateInput, 'user' | 'userId'>) {
		await createLabelSchema.parseAsync(data);

		const lastLabel = await this.prisma.label.findFirst({
			where: { userId },
			orderBy: { order: 'desc' },
		});

		const order = lastLabel ? lastLabel.order + 1 : 0;

		return this.prisma.label.create({
			data: {
				...data,
				userId,
				order,
			},
		});
	}

	async update(userId: string, id: string, data: Omit<Prisma.labelUpdateInput, 'id'>) {
		await updateLabelSchema.parseAsync(data);
		const label = await this.get(userId, { where: { id } });
		if (!label) {
			throw new AppException('Label not found', HttpStatus.NOT_FOUND);
		}

		const existingLabel = await this.get(userId, {
			where: { name: data.name?.toString() },
		});

		if (existingLabel && existingLabel.id !== id) {
			throw new AppException('Label already exists', HttpStatus.BAD_REQUEST);
		}

		return this.prisma.label.update({
			where: { id, userId },
			data,
		});
	}

	async delete(userId: string, id: string) {
		const label = await this.get(userId, { where: { id } });
		if (!label) {
			throw new AppException('Label not found', HttpStatus.NOT_FOUND);
		}

		return this.prisma.label.delete({
			where: { id, userId },
		});
	}

	async reorder(userId: string, ids: string[]) {
		return this.prisma.$transaction(
			ids.map((id, index) =>
				this.prisma.label.update({
					where: { id, userId },
					data: { order: index },
				}),
			),
		);
	}
}
