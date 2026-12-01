import { IsString, IsNotEmpty, MaxLength} from 'class-validator';
import { Transform } from 'class-transformer';

export class LoginDto {
    @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
    @IsString()
    @IsNotEmpty()
    @MaxLength(30)
    username: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(72)
    password: string;
}

// telecharger et ajouter de le vocabula machin pour un second checking des valeurs