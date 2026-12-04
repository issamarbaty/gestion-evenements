<?php

namespace App\Http\Requests;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class OrganisateurRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // le rôle admin est vérifié par le middleware de la route
    }

    public function rules(): array
    {
        $organisateur = $this->route('organisateur');
        $id = $organisateur instanceof User ? $organisateur->id : null;

        return [
            'nom' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:150', Rule::unique('users', 'email')->ignore($id)],
            'telephone' => ['nullable', 'regex:/^0\d{9}$/'],
            'motDePasse' => [$id ? 'nullable' : 'required', 'string', 'min:8'],
        ];
    }
}
