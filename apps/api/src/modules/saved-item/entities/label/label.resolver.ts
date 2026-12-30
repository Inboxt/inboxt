import {
	Resolver,
	Args,
	Context,
	Mutation,
	Query,
	ResolveField,
	Parent,
	Int,
} from '@nestjs/graphql';

import { VOID_RESPONSE } from '~common/constants/void';
import { ActiveUserMeta, ActiveUserMetaType } from '~common/decorators/active-user-meta.decorator';
import { ApiTokenAllowed } from '~common/decorators/api-token.decorator';
import { Void } from '~common/models/void.model';
import { GqlContext } from '~common/types/graphql-context';

import { CreateLabelInput } from './dto/create-label.input';
import { DeleteLabelInput } from './dto/delete-label.input';
import { ReorderLabelsInput } from './dto/reorder-labels.input';
import { UpdateLabelInput } from './dto/update-label.input';
import { Label } from './label.model';
import { LabelService } from './label.service';

@Resolver(() => Label)
export class LabelResolver {
	/** Shared by all labels of a request, so listing them doesn't run a query for each. */
	private readonly countsByRequest = new WeakMap<object, Promise<Map<string, number>>>();

	constructor(private readonly labelService: LabelService) {}

	@ApiTokenAllowed()
	@Mutation(() => Label)
	async createLabel(
		@ActiveUserMeta() activeUser: ActiveUserMetaType,
		@Args('data') data: CreateLabelInput,
	) {
		return this.labelService.create(activeUser.id, data);
	}

	@ApiTokenAllowed()
	@Mutation(() => Label)
	async updateLabel(
		@ActiveUserMeta() activeUser: ActiveUserMetaType,
		@Args('data') data: UpdateLabelInput,
	) {
		const { id, ...input } = data;
		return this.labelService.update(activeUser.id, id, input);
	}

	@Mutation(() => Void)
	async deleteLabel(
		@ActiveUserMeta() activeUser: ActiveUserMetaType,
		@Args('data') data: DeleteLabelInput,
	) {
		await this.labelService.delete(activeUser.id, data.id);
		return VOID_RESPONSE;
	}

	@Mutation(() => [Label])
	async reorderLabels(
		@ActiveUserMeta() activeUser: ActiveUserMetaType,
		@Args('data') data: ReorderLabelsInput,
	) {
		return this.labelService.reorder(activeUser.id, data.ids);
	}

	@ResolveField('itemCount', () => Int, { nullable: true })
	async itemCount(
		@ActiveUserMeta() activeUser: ActiveUserMetaType,
		@Parent() label: Label,
		@Context() { req }: GqlContext,
	) {
		let counts = this.countsByRequest.get(req);
		if (!counts) {
			counts = this.labelService.countActiveItems(activeUser.id);
			this.countsByRequest.set(req, counts);
		}

		return (await counts).get(label.id) ?? 0;
	}

	@ApiTokenAllowed()
	@Query(() => [Label], { nullable: true })
	async labels(@ActiveUserMeta() activeUser: ActiveUserMetaType) {
		return this.labelService.getMany(activeUser.id, {});
	}
}
