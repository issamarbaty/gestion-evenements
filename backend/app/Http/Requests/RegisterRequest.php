<?php

namespace App\Http\Requests;

use App\Models\Prestataire;
use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

// Inscription publique : uniquement organisateur ou prestataire. Jamais admin.
class RegisterRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $prestataire = $this->input('role') === User::ROLE_PRESTATAIRE;

        return [
            'nom' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:150', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
            'role' => ['required', Rule::in([User::ROLE_ORGANISATEUR, User::ROLE_PRESTATAIRE])],
            'telephone' => $prestataire
                ? ['required', 'regex:/^0\d{9}$/']
                : ['nullable', 'regex:/^0\d{9}$/'],
            'service' => $prestataire ? ['required', Rule::in(Prestataire::SERVICES)] : ['nullable'],
            'tarif' => $prestataire ? ['required', 'integer', 'min:0'] : ['nullable'],
        ];
    }
}
