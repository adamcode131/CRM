<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Lead extends Model
{
    use HasFactory;

    protected $fillable = [
        'full_name',
        'email',
        'phone',
        'plan',
        'where_did_you_hear',
        'experience_ecommerce',
        'budget',
        'source',
        'status',
        'assigned_to',
        'assigned_at'
    ];

    public function agent(){
        return $this->belongsTo(User::class, 'assigned_to');
    }
}
