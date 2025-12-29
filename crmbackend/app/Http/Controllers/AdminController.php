<?php

namespace App\Http\Controllers;

use App\Models\Lead;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AdminController extends Controller
{
    
    public function adminlogin(Request $req){
        $user = User::where('email', $req->email)->where('password' , $req->password);
        if($user){
            return response()->json(['success' => true , 'message' => 'Login successful'] , 200);
        }
    }

    public function createAgent(Request $req){
        $req->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:6',
            'role' => 'required|in:agent', // optional check
        ]);

        // Create user
        $user = User::create([
            'name' => $req->name,
            'email' => $req->email,
            'password' => Hash::make($req->password),
            'role' => $req->role,
        ]);

        // Create Passport token
        $token = $user->createToken('token')->accessToken;

        // Return user + token
        return response()->json([
            'user' => $user,
            'token' => $token
        ], 201);
    }

    // public function getAllLeads(){
    //     $leads = Lead::all();
    //     return response()->json($leads);
    // }

    public function getAllLeads(){
        // Eager load the agent relationship
        $leads = Lead::with('agent')->orderBy('created_at', 'desc')->get();
        
        // Transform the data to include agent name
        $transformedLeads = $leads->map(function ($lead) {
            return [
                'id' => $lead->id,
                'full_name' => $lead->full_name,
                'email' => $lead->email,
                'phone' => $lead->phone,
                'plan' => $lead->plan,
                'where_did_you_hear' => $lead->where_did_you_hear,
                'experience_ecommerce' => $lead->experience_ecommerce,
                'budget' => $lead->budget,
                'source' => $lead->source,
                'status' => $lead->status,
                'assigned_to' => $lead->agent ? $lead->agent->name : null, // Agent name
                'assigned_to_id' => $lead->assigned_to, // Agent ID
                'created_at' => $lead->created_at,
                'updated_at' => $lead->updated_at,
            ];
        });
    
        return response()->json($transformedLeads);
    }

    public function getAllAgents(){
        $agents = User::where('role', 'user')->get();
        return response()->json($agents);
    }

    public function assignLeads(Request $request){
        $request->validate([
            'lead_ids' => 'required|array',
            'agent_id' => 'required|exists:users,id',
        ]);
        
        // Update leads with agent_id
        Lead::whereIn('id', $request->lead_ids)
            ->update([
                'assigned_to' => $request->agent_id, // Store user ID
                'assigned_at' => now()
            ]);
        
        return response()->json(['success' => true, 'message' => 'Leads assigned successfully']);
    }
    
}