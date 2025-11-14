create table users(
	id serial primary key,
	name varchar(50) not null ,
	email varchar(30) unique not null,
	password varchar(50) not null 
)