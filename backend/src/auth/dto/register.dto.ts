import { IsString, IsNotEmpty, MaxLength, MinLength, IsEmail, Matches } from 'class-validator';
import { Transform } from 'class-transformer';

export class RegisterDto {
    @Transform(({ value }) => typeof value === 'string' ? value.trim() : value,)
    @IsString()
    @IsNotEmpty()
    @MaxLength(30)
    username: string;

    @Transform(({ value }) => typeof value === 'string' ? value.trim().toLowerCase() : value,)
    @IsString()
    @IsNotEmpty()
    @IsEmail()
    @MaxLength(254)
    email: string;

    @IsString()
    @IsNotEmpty()
    @MinLength(5)
    @MaxLength(72)
    @Matches(/[A-Za-z]/)
    @Matches(/\d/)
    password: string;
}

// telecharger et ajouter de le vocabula machin pour un second checking des valeurs