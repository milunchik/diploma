import {Injectable, UnauthorizedException} from '@nestjs/common';
import {FindUserByIdService} from "../../user";

@Injectable()
export class MeService {
    constructor(
        private readonly findUserByIdService: FindUserByIdService,
    ) {}

    async execute(id: number){
        const user = await this.findUserByIdService.execute(id);

        if (!user) throw new UnauthorizedException();

        return {
            id: user.id,
            role: user.role,
            status: user.status,
            name: user.name,
            email: user.email,
        };
    }
}
